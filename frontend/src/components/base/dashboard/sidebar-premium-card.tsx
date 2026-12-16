import { Link } from "react-router";
import { Check, Crown } from "lucide-react";

type SidebarPremiumCardProps = {
    plan?: string;
    used: number;
    total: number;
};

const benefits = ["Unlimited documents", "Priority AI answers", "Advanced search"];

export function SidebarPremiumCard({ plan = "Free plan", used, total }: SidebarPremiumCardProps) {
    const percent = Math.min(100, Math.round((used / total) * 100));

    return (
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 group-data-[collapsible=icon]:hidden">
            <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-yellow-400 text-neutral-950">
                    <Crown className="size-4" />
                </span>
                <span className="text-sm font-semibold text-neutral-900">{plan}</span>
            </div>

            <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-neutral-600">
                    <span>Credits used</span>
                    <span className="font-medium text-neutral-900">
                        {used} / {total}
                    </span>
                </div>
                <div
                    className="mt-1.5 h-2 overflow-hidden rounded-full bg-yellow-200"
                    role="progressbar"
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Credit usage"
                >
                    <div className="h-full rounded-full bg-yellow-400" style={{ width: `${percent}%` }} />
                </div>
            </div>

            <ul className="mt-3 space-y-1.5">
                {benefits.map((benefit) => (
                    <li key={benefit} className="flex items-center gap-2 text-xs text-neutral-700">
                        <Check className="size-3.5 shrink-0 text-neutral-900" />
                        {benefit}
                    </li>
                ))}
            </ul>

            <Link
                to="/dashboard/subscription"
                className="mt-4 flex h-9 w-full items-center justify-center rounded-lg bg-yellow-400 text-sm font-semibold text-neutral-950 transition-colors hover:bg-yellow-500"
            >
                Upgrade to Premium
            </Link>
        </div>
    );
}