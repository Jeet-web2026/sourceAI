import { useRef } from "react";
import { motion, useInView, useReducedMotion, type MotionProps } from "motion/react";
import Logo from "../header/logo";

const DARK_TOKENS = `--ft-bg:#121311;--ft-surface:#1A1B18;--ft-ink:#F2F2EC;--ft-muted:#A3A39B;--ft-line:#2C2D29;--ft-accent:#6FCF73;--ft-danger:#F4A39F;--ft-danger-bg:#2B1715;`;
const TOKENS = `
.sf{--ft-bg:#FAFAF6;--ft-surface:#FFFFFF;--ft-ink:#151512;--ft-muted:#6B6B64;--ft-line:#E4E4DC;--ft-accent:#3A9D4A;--ft-danger:#A12B27;--ft-danger-bg:#FBECEA;}
.dark .sf{${DARK_TOKENS}}
@media (prefers-color-scheme: dark){:root:not(.light):not(.dark) .sf{${DARK_TOKENS}}}
`;
type Reduce = boolean | null;
type LinkItem = string | { label: string; href: string };

export type FooterColumn = { title: string; links: LinkItem[] };

export type FooterProps = {
    brand?: string;
    columns?: FooterColumn[];
    wordmarkColor?: string;
};

const C = {
    muted: "text-[color:var(--ft-muted)]",
    line: "border-[color:var(--ft-line)]",
    surface: "bg-[var(--ft-surface)]",
};
const FOCUS =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ft-ink)]";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DEFAULT_COLUMNS: FooterColumn[] = [
    { title: "Product", links: ["Integrations", "Changelog"] },
    { title: "Company", links: ["About", "Customers"] },
];

const reveal = (reduce: Reduce, delay = 0): MotionProps =>
    reduce
        ? {}
        : {
            initial: { opacity: 0, y: 16 },
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, margin: "-60px" },
            transition: { duration: 0.55, ease: EASE, delay },
        };


/* ---------- brand, link columns, bottom bar ---------- */
const toLink = (l: LinkItem): { label: string; href: string } =>
    typeof l === "string" ? { label: l, href: `/${l.toLowerCase().replace(/\s+/g, "-")}` } : l;

type LinksSectionProps = { brand: string; columns: FooterColumn[]; reduce: Reduce };

function LinksSection({ brand, columns, reduce }: LinksSectionProps) {
    return (
        <div className={`border-t ${C.line}`}>
            <div className="mx-auto flex max-w-6xl flex-col gap-10 py-14 px-5 md:px-0 md:flex-row md:justify-between">
                <motion.div {...reveal(reduce)} className="md:max-w-xs">
                    <a href="/" className={`inline-flex items-center gap-2.5 ${FOCUS}`}>
                        <Logo />
                    </a>
                    <p className={`mt-4 max-w-xs text-base leading-relaxed ${C.muted}`}>
                        Ask questions about any document and get answers you can trace back to the source.
                    </p>
                </motion.div>

                <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:flex md:gap-16 lg:gap-24">
                    {columns.map((col, i) => (
                        <motion.nav key={col.title} aria-label={col.title} {...reveal(reduce, 0.06 * (i + 1))}>
                            <h3 className="text-sm font-medium">{col.title}</h3>
                            <ul className="mt-4 space-y-3">
                                {col.links.map(toLink).map((l) => (
                                    <li key={l.label}>
                                        <a
                                            href={l.href}
                                            className={`text-[0.9375rem] ${C.muted} underline-offset-4 transition-colors hover:text-[color:var(--ft-ink)] hover:underline ${FOCUS}`}
                                        >
                                            {l.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </motion.nav>
                    ))}
                </div>
            </div>

            <div className={`border-t ${C.line}`}>
                <div className={`mx-auto flex max-w-6xl flex-col gap-2 md:px-0 px-5 py-6 text-sm ${C.muted} sm:flex-row sm:items-center sm:justify-between`}>
                    <p>© {new Date().getFullYear()} {brand}. All rights reserved.</p>
                    <a href="/status" className={`underline-offset-4 hover:text-[color:var(--ft-ink)] hover:underline ${FOCUS}`}>
                        System status
                    </a>
                </div>
            </div>
        </div>
    );
}

/* ---------- oversized product name: full height, sits on the bottom edge ---------- */
type WordmarkProps = { brand: string; color: string; reduce: Reduce };

function Wordmark({ brand, color, reduce }: WordmarkProps) {
    const wrapRef = useRef<HTMLDivElement>(null);
    // Observe the (static) wrapper, not the moving svg: an element translated outside an
    // overflow-hidden parent never counts as visible, so it would never animate in.
    const inView = useInView(wrapRef, { once: true, amount: 0.25 });

    return (
        <div ref={wrapRef} className="overflow-hidden pt-4 max-w-6xl mx-auto" aria-hidden="true">
            <motion.svg
                viewBox="0 0 1000 100"
                preserveAspectRatio="xMidYMax meet"
                className="block w-full select-none md:px-0 px-5"
                initial={reduce ? false : { y: "100%" }}
                animate={{ y: reduce || inView ? "0%" : "100%" }}
                transition={{ duration: 1, ease: EASE }}
            >
                <text
                    x="0"
                    y="97"
                    textLength="1000"
                    lengthAdjust="spacingAndGlyphs"
                    fill={color}
                    style={{ fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: 128, letterSpacing: "-0.04em" }}
                >
                    {brand}
                </text>
            </motion.svg>
        </div>
    );
}

/* ---------- footer ---------- */
export default function Footer({
    brand = "SOURCESENSE",
    columns = DEFAULT_COLUMNS,
    wordmarkColor = "var(--ft-ink)",
}: FooterProps) {
    const reduce = useReducedMotion();

    return (
        <footer className="sf bg-[var(--ft-bg)] font-['Inter',sans-serif] text-[color:var(--ft-ink)]">
            <style>{TOKENS}</style>
            <LinksSection brand={brand} columns={columns} reduce={reduce} />
            <Wordmark brand={brand} color={wordmarkColor} reduce={reduce} />
        </footer>
    );
}