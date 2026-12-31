import { Link } from "react-router";
import { Check, Crown } from "lucide-react";

type SidebarPremiumCardProps = {
    nextPlan?: string;
    currentCredits?: number;
    nextCredits?: number;
    features?: string[];
    nextPlanCode?: string
};

const defaultFeatures = [
    "Unlimited documents",
    "Priority AI answers",
    "Advanced search",
];

export function SidebarPremiumCard({
    nextPlan = "Premium",
    currentCredits = 500,
    nextCredits = 1500,
    features = defaultFeatures,
    nextPlanCode = "pro"
}: SidebarPremiumCardProps) {
    const ratio = currentCredits > 0 ? nextCredits / currentCredits : 0;
    const showMultiplier = ratio > 1;
    const multiplier = Number.isInteger(ratio) ? String(ratio) : ratio.toFixed(1);

    return (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 group-data-[collapsible=icon]:hidden">
            <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-yellow-400 text-neutral-950">
                    <Crown className="size-4" />
                </span>
                <span className="text-sm font-semibold text-neutral-900">Upgrade to {nextPlan}</span>
            </div>

            {showMultiplier && (
                <div className="mt-3 flex items-center gap-3">
                    <p
                        className="text-3xl font-bold leading-none tracking-tight text-neutral-950"
                        aria-label={`${multiplier} times more credits`}
                    >
                        ×{multiplier}
                    </p>
                    <div className="text-xs text-neutral-600">
                        <p className="font-semibold text-neutral-900">more credits</p>
                        <p className="tabular-nums">
                            {currentCredits.toLocaleString()} → {nextCredits.toLocaleString()}
                        </p>
                    </div>
                </div>
            )}

            <ul className="mt-2 space-y-1.5">
                {features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-xs text-neutral-700">
                        <Check className="size-3.5 shrink-0 text-neutral-900" />
                        {feature}
                    </li>
                ))}
            </ul>

            <Link
                to={'/dashboard/subscription/?plan=' + nextPlanCode}
                className="mt-4 flex h-9 w-full items-center justify-center rounded-lg bg-yellow-400 text-sm font-semibold text-neutral-950 transition-colors hover:bg-yellow-500"
            >
                See {nextPlan} plan
            </Link>
        </div>
    );
}