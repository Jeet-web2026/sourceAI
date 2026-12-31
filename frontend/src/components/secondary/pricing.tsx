import { useState } from "react";
import { Check } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { Link } from "react-router";
import { Skeleton } from "../ui/skeleton";
import { usePlans, type Plan } from "../../hooks/usePlans";
import { useCurrentUser } from "../../hooks/useCurrentUser";

const sizes = {
    Small: "Up to 50 people getting started with shared document search.",
    Mid: "Growing companies with several departments and shared workspaces.",
    Large: "Organization-wide rollout with custom security and support needs.",
};
type Size = keyof typeof sizes;

function priceOf(plan: Plan) {
    if (plan.planPrice === null) return { price: "Custom", note: "quote" };

    const amount = plan.planPrice / 100;
    const price = new Intl.NumberFormat(plan.currency === "INR" ? "en-IN" : "en-US", {
        style: "currency",
        currency: plan.currency,
        minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
        maximumFractionDigits: 2,
    }).format(amount);

    const note = plan.planPrice === 0 ? "forever"
        : plan.validityDays === 30 ? "per month"
            : plan.validityDays === 365 ? "per year"
                : plan.validityDays ? `for ${plan.validityDays} days` : "";

    return { price, note };
}

function PlanSkeleton() {
    return (
        <div className="flex flex-col gap-4 rounded-sm border border-gray-200 p-8">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-12 w-36" />
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-4 w-3/4" />)}
            <Skeleton className="mt-4 h-12 w-full" />
        </div>
    );
}

export function Pricing() {
    const { data, isPending, isError, refetch } = usePlans();
    const [size, setSize] = useState<Size>("Small");
    const plans = [...(data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
    const { data: user } = useCurrentUser();
    const isLoggedIn = Boolean(user);

    return (
        <MotionConfig reducedMotion="user">
            <section id="pricing" className="mb-20 w-full scroll-mt-24 px-6 md:pt-10 md:pb-30">
                <div className="mx-auto max-w-6xl">
                    <h2 className="text-center font-serif text-4xl tracking-tight text-foreground sm:text-5xl">
                        Simple plans. <em className="text-muted-foreground">Room to grow.</em>
                    </h2>

                    {isError && !data ? (
                        <div className="mt-12 text-center">
                            <p className="text-muted-foreground">Couldn’t load plans.</p>
                            <button type="button" onClick={() => refetch()} className="mt-3 rounded-sm border px-4 py-2 text-sm">
                                Try again
                            </button>
                        </div>
                    ) : (
                        <div className="mt-12 grid gap-5 md:grid-cols-3" aria-busy={isPending}>
                            {isPending && [0, 1, 2].map((i) => <PlanSkeleton key={i} />)}

                            {plans.map((plan, i) => {
                                const { price, note } = priceOf(plan);
                                const featured = plan.isRecommended;
                                const custom = plan.planPrice === null;
                                const planQuery = `plan=${encodeURIComponent(plan.code)}`;

                                const to = custom
                                    ? `/contact?size=${size.toLowerCase()}`
                                    : isLoggedIn
                                        ? `/dashboard/subscription?${planQuery}`
                                        : plan.planPrice === 0
                                            ? "/signup"
                                            : `/signup?${planQuery}`;
                                const action = custom ? "Contact sales"
                                    : plan.planPrice === 0 ? "Start free" : `Choose ${plan.planName}`;

                                return (
                                    <motion.article
                                        key={plan.id}
                                        initial={{ opacity: 0, y: 32 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        whileHover={{ y: -6, transition: { duration: 0.2 } }}
                                        viewport={{ once: true, amount: 0.2 }}
                                        transition={{ duration: 0.5, delay: i * 0.1 }}
                                        className={`flex flex-col rounded-sm border p-8 transition-shadow hover:shadow-xl ${featured ? "border-neutral-950 bg-neutral-950 text-white" : "bg-card text-card-foreground"}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <h3 className="font-serif text-2xl">{plan.planName}</h3>
                                            {featured && <span className="rounded-sm bg-yellow-400 px-2 py-1 text-xs font-semibold text-black">Recommended</span>}
                                        </div>
                                        <p className={`mt-2 min-h-11 text-sm ${featured ? "text-neutral-300" : "text-muted-foreground"}`}>{plan.description}</p>
                                        <p className="mt-4 flex h-16 items-baseline gap-2">
                                            <span className="font-serif text-5xl">{price}</span>
                                            <span className={`text-sm ${featured ? "text-neutral-400" : "text-muted-foreground"}`}>{note}</span>
                                        </p>

                                        {custom && (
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
                                            {[...plan.features].sort((a, b) => a.sortOrder - b.sortOrder).map((feature) => (
                                                <li key={feature.id} className="flex items-center gap-3">
                                                    <span className="grid size-4 shrink-0 place-items-center rounded-full bg-green-600 text-white">
                                                        <Check className="size-3" aria-hidden="true" />
                                                    </span>
                                                    {feature.title}
                                                </li>
                                            ))}
                                        </ul>

                                        <Link
                                            to={to}
                                            className={`mt-auto flex h-12 items-center justify-center rounded-sm border text-sm font-semibold transition-colors ${featured ? "border-yellow-400 bg-yellow-400 text-black hover:bg-yellow-300" : "bg-background hover:bg-muted"}`}
                                        >
                                            {action}
                                        </Link>
                                    </motion.article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>
        </MotionConfig>
    );
}