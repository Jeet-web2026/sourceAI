import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

export function CursorDot() {
    const reduceMotion = useReducedMotion();
    const [visible, setVisible] = useState(false);
    const [active, setActive] = useState(false);

    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const spring = { stiffness: 500, damping: 35, mass: 0.5 };
    const springX = useSpring(x, spring);
    const springY = useSpring(y, spring);

    useEffect(() => {
        let inside = false;

        const move = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;

            x.set(e.clientX);
            y.set(e.clientY);

            if (!inside) {
                springX.jump(e.clientX);
                springY.jump(e.clientY);
                inside = true;
            }

            setVisible(true);
            setActive(!!(e.target as Element).closest("a, button"));
        };

        const leave = () => {
            inside = false;
            setVisible(false);
        };

        window.addEventListener("pointermove", move);
        document.documentElement.addEventListener("pointerleave", leave);

        return () => {
            window.removeEventListener("pointermove", move);
            document.documentElement.removeEventListener("pointerleave", leave);
        };
    }, [x, y, springX, springY]);

    if (reduceMotion) return null;

    return (
        <motion.div
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-50 -ml-1.5 -mt-1.5 size-3 rounded-full bg-yellow-400"
            style={{ x: springX, y: springY }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
                opacity: visible ? (active ? 0.6 : 1) : 0,
                scale: visible ? (active ? 2.5 : 1) : 0,
            }}
            transition={{ duration: 0.2 }}
        />
    );
}