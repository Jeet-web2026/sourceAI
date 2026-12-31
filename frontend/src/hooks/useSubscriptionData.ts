import { useQuery } from "@tanstack/react-query"
import { isCurrencyCode, type CurrencyCode, type PlanId } from "../lib/pricing"
import { api } from "../services/api"
import type { Invoice, SubscriptionData } from "../components/base/dashboard/subscription"
import { useCurrentUser } from "./useCurrentUser"

type PlanDto = {
    planName: string
    status: "active" | "past_due" | "cancelled" | "expired"
    amount: number | null
    currency: string | null
    renewsAt: string | null
    cancelAtPeriodEnd: boolean
    creditsTotal: number
    creditsUsed: number
    creditsResetAt: string | null
    nxtPlan: string | null
    nxtPlanPrice: number | null
    nxtPlanName: string | null
    nxtPlanFeatures: string[] | null
    nxtPlanCode: string | null
}

type TransactionDto = {
    id: string
    status: "pending" | "paid" | "failed" | "refunded"
    description: string
    amount: number
    currency: string
    creditsAdded: number
    createdAt: string
}

const toCurrency = (code: string | null): CurrencyCode => (isCurrencyCode(code) ? code : "INR")

const toMajor = (amount: number, currency: string) => {
    const digits =
        new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2
    return amount / 10 ** digits
}

async function fetchPlan(): Promise<PlanDto | null> {
    const res = await api.get("/v1/billing/subscription")
    const body: { subscription: PlanDto | null } = res.data.data ?? res.data
    return body.subscription
}

function hasAccess(plan: PlanDto | null) {
    if (!plan || plan.status === "expired") return false
    if (plan.status === "cancelled") return !!plan.renewsAt && new Date(plan.renewsAt).getTime() > Date.now()
    return true
}

async function fetchTransactions() {
    const all: TransactionDto[] = []
    for (let page = 1; ; page++) {
        const res = await api.get("/v1/billing/transactions", { params: { page, limit: 100 } })
        const body: { items: TransactionDto[]; total: number } = res.data.data ?? res.data
        all.push(...body.items)
        if (body.items.length === 0 || all.length >= body.total) return all
    }
}

const toInvoice = (t: TransactionDto): Invoice => ({
    id: t.id,
    date: t.createdAt,
    description: t.description,
    amount: toMajor(t.amount, t.currency),
    currency: toCurrency(t.currency),
    status: t.status === "pending" ? "open" : t.status,
    credits: t.creditsAdded || undefined,
})

async function fetchSubscriptionData(): Promise<SubscriptionData> {
    const [plan, transactions] = await Promise.all([fetchPlan(), fetchTransactions()])

    const currency = toCurrency(plan?.currency ?? null)
    const subscribed = hasAccess(plan)

    return {
        subscribed,
        plan: (subscribed ? plan?.planName.toLowerCase() : "free") as PlanId,
        status: plan?.status ?? "expired",
        renewsOn: plan?.renewsAt ?? "",
        currency,
        amount: plan?.amount != null ? toMajor(plan.amount, currency) : null,
        credits: { used: plan?.creditsUsed ?? 0, total: plan?.creditsTotal ?? 0 },
        creditsResetAt: plan?.creditsResetAt ?? null,
        paymentMethod: null,
        invoices: transactions.map(toInvoice),
        nxtPlan: plan?.nxtPlan ?? null,
        nxtPlanPrice: plan?.nxtPlanPrice ?? 0,
        nxtPlanName: plan?.nxtPlanName ?? null,
        nxtPlanFeatures: plan?.nxtPlanFeatures ?? null,
        nxtPlanCode: plan?.nxtPlanCode ?? null,
    }
}

export function useSubscriptionData() {
    const { data: user } = useCurrentUser();

    const { data, error, refetch } = useQuery({
        queryKey: ["subscription", user?.id],
        queryFn: fetchSubscriptionData,
        enabled: !!user?.id,
        staleTime: 5 * 60 * 1000,
    });

    return {
        data: data ?? null,
        error: !data && error ? error.message : "",
        retry: () => void refetch(),
    };
}