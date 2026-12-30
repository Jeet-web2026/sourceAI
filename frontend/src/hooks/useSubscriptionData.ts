import * as React from "react"
import { isCurrencyCode, type CurrencyCode, type PlanId } from "../lib/pricing"
import { api } from "../services/api"
import type { Invoice, SubscriptionData } from "../components/base/dashboard/subscription"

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

export function useSubscriptionData() {
    const [data, setData] = React.useState<SubscriptionData | null>(null)
    const [error, setError] = React.useState("")
    const [attempt, setAttempt] = React.useState(0)

    React.useEffect(() => {
        let ignore = false

        async function load() {
            try {
                const [plan, transactions] = await Promise.all([fetchPlan(), fetchTransactions()])
                if (ignore) return

                const currency = toCurrency(plan?.currency ?? null)
                const subscribed = hasAccess(plan)
                setData({
                    subscribed,
                    plan: (subscribed ? plan?.planName.toLowerCase() : "free") as PlanId,
                    status: plan?.cancelAtPeriodEnd || plan?.status === "cancelled" ? "canceling" : "active",
                    renewsOn: plan?.renewsAt ?? "",
                    currency,
                    amount: plan?.amount != null ? toMajor(plan.amount, currency) : null,
                    credits: { used: plan?.creditsUsed ?? 0, total: plan?.creditsTotal ?? 0 },
                    creditsResetAt: plan?.creditsResetAt ?? null,
                    paymentMethod: null,
                    invoices: transactions.map(toInvoice),
                    nxtPlan: plan?.nxtPlan ?? null
                })
            } catch (e) {
                if (!ignore) setError(e instanceof Error ? e.message : "Failed to load subscription.")
            }
        }

        void load()
        return () => {
            ignore = true
        }
    }, [attempt])

    const retry = () => {
        setError("")
        setAttempt((n) => n + 1)
    }

    return { data, error, retry }
}