import type { ReactNode } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import {
    CreditCard,
    FileText,
    FolderOpen,
    Plus,
    Settings2,
    Zap,
    type LucideIcon,
} from "lucide-react";

import DashboardLayout from "../../layouts/dashboardLayout";
import { selectUser } from "../../store/auth/authSlice";
import { CreditHistoryTable, type LedgerEntry } from "./credit-history-table";
import { useSubscriptionData } from "../../hooks/useSubscriptionData";
import { Button } from "../../components/ui/button";
import FullScreenLoader from "../common/fullscreenLoader";


type PaymentMethod = { brand: string; last4: string; expires: string };

const documentCount = 24;
const paymentMethod: PaymentMethod | null = { brand: "Visa", last4: "4242", expires: "08/28" };

export const MOCK_LEDGER: LedgerEntry[] = [
    { id: "1", date: "2026-12-14T10:22:00Z", activity: "Uploaded Q3-financial-report.pdf", type: "used", credits: 5 },
    { id: "2", date: "2026-12-12T08:05:00Z", activity: "Credit pack purchase (100 credits)", type: "added", credits: 100 },
    { id: "3", date: "2026-12-10T16:40:00Z", activity: "Asked 12 questions on employee-handbook.docx", type: "used", credits: 12 },
    { id: "4", date: "2026-12-03T11:15:00Z", activity: "Uploaded vendor-contract.pdf", type: "used", credits: 4 },
    { id: "5", date: "2026-11-28T09:00:00Z", activity: "Monthly free credits", type: "added", credits: 20 },
    { id: "6", date: "2026-11-20T14:30:00Z", activity: "Summarized research-paper.pdf", type: "used", credits: 6 },
    { id: "7", date: "2026-11-08T19:45:00Z", activity: "Credit pack purchase (50 credits)", type: "added", credits: 50 },
];

function getGreeting(now = new Date()) {
    const hour = now.getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
}

function StatCard({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
    return (
        <div className="flex flex-col rounded-xl border bg-white p-5">
            <div className="flex items-center gap-2 text-sm text-neutral-500">
                <span className="flex size-8 items-center justify-center rounded-lg bg-yellow-100 text-neutral-900">
                    <Icon className="size-4" />
                </span>
                {label}
            </div>
            <div className="mt-4 flex flex-1 flex-col">{children}</div>
        </div>
    );
}

function CardLink({
    to,
    icon: Icon,
    children,
    variant = "secondary",
}: {
    to: string;
    icon: LucideIcon;
    children: ReactNode;
    variant?: "primary" | "secondary";
}) {
    const styles =
        variant === "primary"
            ? "bg-yellow-400 text-neutral-950 hover:bg-yellow-500"
            : "border border-neutral-200 bg-white text-neutral-900 hover:border-yellow-400 hover:bg-yellow-50";

    return (
        <div className="mt-auto pt-4">
            <Link
                to={to}
                className={`group inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 ${styles}`}
            >
                <Icon className="size-4 shrink-0" />
                {children}

            </Link>
        </div>
    );
}

export const Dashboard = () => {
    const user = useSelector(selectUser);
    const firstName = user?.name?.split(" ")[0];
    const { data, error, retry } = useSubscriptionData()

    if (error) {
        return (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-[#faf9f6]">
                <p className="text-sm text-red-600">We couldn't load your billing details.</p>
                <Button variant="outline" onClick={retry}>
                    Try again
                </Button>
            </div>
        )
    }

    if (!data) {
        return (
            <FullScreenLoader />
        )
    }

    const { used, total } = data.credits;
    const percent = Math.min(100, Math.round((used / total) * 100));
    const left = Math.max(0, total - used);

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold text-neutral-900">
                        {getGreeting()}
                        {firstName ? `, ${firstName}` : ""}
                    </h1>
                    <p className="text-sm text-neutral-500">Your usage and billing at a glance.</p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <StatCard icon={Zap} label="Credits used">
                        <p className="text-3xl font-semibold tabular-nums text-neutral-900">
                            {used}
                            <span className="text-base font-normal text-neutral-500"> / {total}</span>
                        </p>
                        <div
                            className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-100"
                            role="progressbar"
                            aria-valuenow={percent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label="Credit usage"
                        >
                            <div className="h-full rounded-full bg-yellow-400" style={{ width: `${percent}%` }} />
                        </div>
                        <p className="mt-2 text-sm text-neutral-500">{left} credits left</p>
                    </StatCard>

                    <StatCard icon={FileText} label="Documents uploaded">
                        <p className="text-3xl font-semibold tabular-nums text-neutral-900">{documentCount}</p>
                        <CardLink to="/dashboard/documents" icon={FolderOpen}>
                            View documents
                        </CardLink>
                    </StatCard>

                    <StatCard icon={CreditCard} label="Payment method">
                        {paymentMethod ? (
                            <>
                                <p className="text-lg font-semibold text-neutral-900">
                                    {paymentMethod.brand} •••• {paymentMethod.last4}
                                </p>
                                <p className="text-sm text-neutral-500">Expires {paymentMethod.expires}</p>
                                <CardLink to="/dashboard/subscription" icon={Settings2}>
                                    Manage
                                </CardLink>
                            </>
                        ) : (
                            <>
                                <p className="text-lg font-semibold text-neutral-900">No payment method</p>
                                <CardLink to="/dashboard/subscription" icon={Plus} variant="primary">
                                    Add payment method
                                </CardLink>
                            </>
                        )}
                    </StatCard>
                </div>

                <CreditHistoryTable entries={MOCK_LEDGER} />
            </div>
        </DashboardLayout>
    );
};