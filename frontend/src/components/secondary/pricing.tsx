import { useState } from "react";
import { Check } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Link } from "react-router";

const PRO_PRICE = { monthly: 19, annual: 15 };

type Billing = keyof typeof PRO_PRICE;

const sizes = {
    Small: "Up to 50 people getting started with shared document search.",
    Mid: "Growing companies with several departments and shared workspaces.",
    Large: "Organization-wide rollout with custom security and support needs.",
};

type Size = keyof typeof sizes;

export function Pricing() {
    const [billing, setBilling] = useState<Billing>("monthly");
    const [size, setSize] = useState<Size>("Small");

    const plans = [
        {
            name: "Free",
            audience: "For students and individuals.",
            price: "$0",
            note: "forever",
            features: ["Limited document uploads", "Ask questions in plain English", "Answers with sources", "1 user"],
            action: "Start free",
            to: "/signup",
        },
        {
            name: "Pro",
            audience: "For entrepreneurs and founders.",
            price: `$${PRO_PRICE[billing]}`,
            note: billing === "monthly" ? "per month" : "per month, billed yearly",
            features: ["Everything in Free", "Higher upload limits", "Compare with earlier documents", "Risk highlights and reports", "Priority support"],
            action: "Choose Pro",
            to: `/signup?plan=pro&billing=${billing}`,
            featured: true,
        },
        {
            name: "Enterprise",
            audience: "For small, mid-size and large companies.",
            price: "Custom",
            note: "quote",
            features: ["Everything in Pro", "Team workspaces and roles", "Custom usage limits", "Security review support", "Dedicated onboarding"],
            action: "Contact sales",
            to: `/contact?size=${size.toLowerCase()}`,
        },
    ];

    return (
        <MotionConfig reducedMotion="user">
            <section id="pricing" className="w-full scroll-mt-20 px-6 md:pb-30 mb-20 md:pt-10 scroll-mt-24">
                <div className="mx-auto max-w-6xl">
                    <h2 className="text-center font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
                        Simple plans. <em className="text-muted-foreground">Room to grow.</em>
                    </h2>

                    <div className="mt-8 flex justify-center">
                        <div className="relative grid grid-cols-2 rounded-sm border bg-muted p-1">
                            <span
                                aria-hidden="true"
                                className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-sm bg-background shadow-sm transition-transform duration-300 ${billing === "annual" ? "translate-x-full" : ""}`}
                            />
                            {(["monthly", "annual"] as const).map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    onClick={() => setBilling(option)}
                                    aria-pressed={billing === option}
                                    className="relative px-5 py-2 text-sm font-medium capitalize text-muted-foreground transition-colors aria-pressed:text-foreground"
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-12 grid gap-5 md:grid-cols-3">
                        {plans.map((plan, i) => (
                            <motion.article
                                key={plan.name}
                                initial={{ opacity: 0, y: 32 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.5, delay: i * 0.1 }}
                                className={`flex flex-col rounded-sm border p-8 transition-shadow hover:shadow-xl ${plan.featured ? "border-neutral-950 bg-neutral-950 text-white" : "bg-card text-card-foreground"}`}
                            >
                                <div className="flex items-center justify-between">
                                    <h3 className="font-serif text-2xl">{plan.name}</h3>
                                    {plan.featured && <span className="rounded-sm bg-yellow-400 px-2 py-1 text-xs font-semibold text-black">Recommended</span>}
                                </div>
                                <p className={`mt-2 min-h-11 text-sm ${plan.featured ? "text-neutral-300" : "text-muted-foreground"}`}>{plan.audience}</p>

                                <p className="mt-4 flex h-16 items-baseline gap-2">
                                    <AnimatePresence mode="wait" initial={false}>
                                        <motion.span
                                            key={plan.price}
                                            initial={{ opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -12 }}
                                            transition={{ duration: 0.2 }}
                                            className="font-serif text-5xl"
                                        >
                                            {plan.price}
                                        </motion.span>
                                    </AnimatePresence>
                                    <span className={`text-sm ${plan.featured ? "text-neutral-400" : "text-muted-foreground"}`}>{plan.note}</span>
                                </p>

                                {plan.name === "Enterprise" && (
                                    <div className="mt-4">
                                        <div className="flex gap-2" role="group" aria-label="Company size">
                                            {(Object.keys(sizes) as Size[]).map((option) => (
                                                <button
                                                    key={option}
                                                    type="button"
                                                    onClick={() => setSize(option)}
                                                    aria-pressed={size === option}
                                                    className="flex-1 rounded-sm border py-1.5 text-xs font-medium transition-colors hover:bg-muted aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                                                >
                                                    {option}
                                                </button>
                                            ))}
                                        </div>
                                        <p className="mt-2 min-h-10 text-xs leading-5 text-muted-foreground">{sizes[size]}</p>
                                    </div>
                                )}

                                <ul className="my-6 space-y-3 text-sm">
                                    {plan.features.map((feature) => (
                                        <li key={feature} className="flex items-center gap-3">
                                            <span className="grid size-4 shrink-0 place-items-center rounded-full bg-green-600 text-white">
                                                <Check className="size-3" aria-hidden="true" />
                                            </span>
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    to={plan.to}
                                    className={`mt-auto flex h-12 items-center justify-center rounded-sm border text-sm font-semibold transition-colors ${plan.featured ? "border-yellow-400 bg-yellow-400 text-black hover:bg-yellow-300" : "bg-background hover:bg-muted"}`}
                                >
                                    {plan.action}
                                </Link>
                            </motion.article>
                        ))}
                    </div>
                </div>
            </section>
        </MotionConfig>
    );
}