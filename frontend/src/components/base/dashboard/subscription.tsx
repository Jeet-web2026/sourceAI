import * as React from "react"
import {
    AlertCircle,
    ArrowLeftRight,
    Check,
    ChevronRight,
    CreditCard,
    Download,
    FileText,
    RotateCcw,
    Search,
    XCircle,
    Zap,
} from "lucide-react"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "../../ui/alert-dialog"
import { Avatar, AvatarFallback } from "../../ui/avatar"
import { Badge } from "../../ui/badge"
import { Button } from "../../ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "../../ui/card"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "../../ui/dialog"
import { Input } from "../../ui/input"
import { Label } from "../../ui/label"
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "../../ui/pagination"
import { Progress } from "../../ui/progress"
import { RadioGroup, RadioGroupItem } from "../../ui/radio-group"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../../ui/select"
import { Separator } from "../../ui/separator"
import {
    CURRENCIES,
    FEATURES,
    PRO_MONTHLY_PRICE,
    formatPrice,
    isCurrencyCode,
    saveCurrency,
    type CurrencyCode,
    type PlanId,
} from "../../../lib/pricing"
import { cn } from "cn"
import DashboardLayout from "../../../layouts/dashboardLayout"

export type Invoice = {
    id: string
    /** ISO date, e.g. "2026-12-14" */
    date: string
    description: string
    amount: number
    currency: CurrencyCode
    status: "paid" | "open" | "failed"
    /** Credits added by this purchase (credit packs only) */
    credits?: number
}

export type SubscriptionData = {
    plan: PlanId
    status: "active" | "canceling"
    /** ISO date, e.g. "2027-01-14" */
    renewsOn: string
    currency: CurrencyCode
    credits: { used: number; total: number }
    paymentMethod: { brand: string; last4: string; expires: string } | null
    invoices: Invoice[]
}

type Props = {
    data: SubscriptionData
    onChangePlan?: (plan: PlanId, currency: CurrencyCode) => void | Promise<void>
    onCancel?: () => void | Promise<void>
    onResume?: () => void | Promise<void>
    onContactSales?: () => void
    onUpdatePaymentMethod?: () => void
    onCurrencyChange?: (currency: CurrencyCode) => void
    onDownloadInvoice?: (invoice: Invoice) => void
    onDownloadAll?: () => void
    onTopUp?: () => void
    onHelp?: () => void
}

const STATIC_SUBSCRIPTION: SubscriptionData = {
    plan: "pro",
    status: "active",
    renewsOn: "2027-01-14",
    currency: "INR",
    credits: { used: 120, total: 500 },
    paymentMethod: { brand: "Visa", last4: "4242", expires: "08/28" },
    invoices: [
        { id: "INV-1043", date: "2026-12-14", description: "Pro plan, monthly", amount: 1499, currency: "INR", status: "paid" },
        { id: "INV-1021", date: "2026-12-12", description: "Credit pack", amount: 499, currency: "INR", status: "paid", credits: 100 },
        { id: "INV-0988", date: "2026-11-14", description: "Pro plan, monthly", amount: 1499, currency: "INR", status: "paid" },
        { id: "INV-0951", date: "2026-10-14", description: "Pro plan, monthly", amount: 1499, currency: "INR", status: "paid" },
        { id: "INV-0989", date: "2026-11-14", description: "Pro plan, monthly", amount: 1499, currency: "INR", status: "failed" },
        { id: "INV-0969", date: "2026-09-14", description: "Pro plan, monthly", amount: 1499, currency: "INR", status: "failed" },
    ],
}

const PLAN_META: Record<PlanId, { name: string; tagline: string }> = {
    free: { name: "Free", tagline: "For students and individuals." },
    pro: { name: "Pro", tagline: "For entrepreneurs and founders." },
    enterprise: { name: "Enterprise", tagline: "For companies and teams." },
}

function planPrice(plan: PlanId, currency: CurrencyCode): number | null {
    if (plan === "free") return 0
    if (plan === "pro") return PRO_MONTHLY_PRICE[currency]
    return null
}

function daysUntil(iso: string): number | null {
    const t = new Date(iso).getTime()
    if (Number.isNaN(t)) return null
    return Math.max(0, Math.ceil((t - Date.now()) / 86_400_000))
}

const fmtLong = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })

const fmtShort = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

const fmtMonth = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })

function groupByMonth(invoices: Invoice[]) {
    const groups = new Map<string, Invoice[]>()
    for (const inv of invoices) {
        const key = fmtMonth(inv.date)
        groups.set(key, [...(groups.get(key) ?? []), inv])
    }
    return Array.from(groups, ([month, items]) => ({ month, items }))
}

const ALL_MONTHS = "All Months"
const PAGE_SIZE = 5

/** 1 … 4 5 6 … 9 style page list */
function pageList(current: number, total: number): (number | "…")[] {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
    const pages = new Set([1, total, current - 1, current, current + 1])
    const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
    const out: (number | "…")[] = []
    sorted.forEach((n, i) => {
        if (i > 0 && n - sorted[i - 1] > 1) out.push("…")
        out.push(n)
    })
    return out
}

const YELLOW_BTN = "bg-yellow-400 font-semibold text-neutral-950 hover:bg-yellow-300"
// Explicit padding/gap so Card parts look the same on old and new shadcn versions.
const CARD = "gap-0 rounded-lg border-neutral-200/70 bg-white py-0 shadow-none"
const HEAD = "px-6 pb-0 pt-6"
const BODY = "px-6 pb-6 pt-0"

export function Subscription({
    data = STATIC_SUBSCRIPTION,
    ...handlers
}: Omit<Props, "data"> & { data?: SubscriptionData }) {
    return <SubscriptionView data={data} {...handlers} />
}

function SubscriptionView({
    data,
    onChangePlan,
    onCancel,
    onResume,
    onContactSales,
    onUpdatePaymentMethod,
    onCurrencyChange,
    onDownloadInvoice,
    onDownloadAll,
    onTopUp,
    onHelp,
}: Props) {
    const [plan, setPlan] = React.useState(data.plan)
    const [status, setStatus] = React.useState(data.status)
    const [currency, setCurrency] = React.useState(data.currency)
    const [busy, setBusy] = React.useState(false)

    const [planDialog, setPlanDialog] = React.useState(false)
    const [cancelDialog, setCancelDialog] = React.useState(false)
    const [selected, setSelected] = React.useState<PlanId>(data.plan)
    const [query, setQuery] = React.useState("")
    const [month, setMonth] = React.useState<string>(ALL_MONTHS)
    const [page, setPage] = React.useState(1)

    React.useEffect(() => {
        setPlan(data.plan)
        setStatus(data.status)
        setCurrency(data.currency)
    }, [data.plan, data.status, data.currency])

    const price = planPrice(plan, currency)
    const { used, total } = data.credits
    const left = Math.max(0, total - used)
    const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0
    const days = daysUntil(data.renewsOn)
    const renewsLabel = fmtLong(data.renewsOn)
    const isFree = plan === "free"
    const canceling = status === "canceling"

    const monthOptions = React.useMemo(
        () => Array.from(new Set(data.invoices.map((i) => fmtMonth(i.date)))),
        [data.invoices]
    )
    const filtered = React.useMemo(() => {
        const q = query.trim().toLowerCase()
        return [...data.invoices]
            .sort((a, b) => b.date.localeCompare(a.date))
            .filter((inv) => {
                if (month !== ALL_MONTHS && fmtMonth(inv.date) !== month) return false
                if (!q) return true
                return [inv.description, inv.id, inv.status, fmtShort(inv.date), String(inv.amount)]
                    .join(" ")
                    .toLowerCase()
                    .includes(q)
            })
    }, [data.invoices, query, month])
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const safePage = Math.min(page, totalPages)
    const pageStart = (safePage - 1) * PAGE_SIZE
    const pageItems = filtered.slice(pageStart, pageStart + PAGE_SIZE)
    const groups = groupByMonth(pageItems)

    const run = async (fn: () => void | Promise<void>, after: () => void) => {
        setBusy(true)
        try {
            await fn()
            after()
        } finally {
            setBusy(false)
        }
    }

    const confirmPlanChange = () => {
        if (selected === "enterprise") {
            onContactSales?.()
            setPlanDialog(false)
            return
        }
        void run(
            () => onChangePlan?.(selected, currency),
            () => {
                setPlan(selected)
                setStatus("active")
                setPlanDialog(false)
            }
        )
    }

    const confirmCancel = () =>
        void run(
            () => onCancel?.(),
            () => {
                setStatus("canceling")
                setCancelDialog(false)
            }
        )

    const resume = () => void run(() => onResume?.(), () => setStatus("active"))

    const changeCurrency = (v: string | null) => {
        if (!isCurrencyCode(v)) return
        setCurrency(v)
        saveCurrency(v)
        onCurrencyChange?.(v)
    }

    const openPlanDialog = () => {
        setSelected(plan)
        setPlanDialog(true)
    }

    const currencyInfo = CURRENCIES.find((c) => c.code === currency)

    const quickActions = [
        { label: isFree ? "Upgrade" : "Change plan", icon: ArrowLeftRight, onClick: openPlanDialog, primary: true },
        { label: "Card", icon: CreditCard, onClick: onUpdatePaymentMethod },
        { label: "Receipts", icon: Download, onClick: onDownloadAll },
        { label: "Help", icon: AlertCircle, onClick: onHelp },
    ]

    return (
        <DashboardLayout>
            <div className="mx-auto w-full bg-[#faf9f6] p-2">
                {/* ───────────── Header ───────────── */}
                <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight">Subscription</h1>
                        <p className="mt-1 text-neutral-500">Your plan, credits and billing.</p>
                    </div>

                    <Select value={currency} onValueChange={changeCurrency}>
                        <SelectTrigger
                            aria-label="Billing currency"
                            className="h-11 w-full gap-2 rounded-lg border-neutral-200 bg-white pl-4 pr-3 shadow-none sm:w-auto"
                        >
                            <span className="text-sm font-normal text-neutral-500">Pay in</span>
                            <SelectValue>
                                <span className="font-semibold">
                                    {currency} · {currencyInfo?.label}
                                </span>
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent align="end">
                            {CURRENCIES.map((c) => (
                                <SelectItem key={c.code} value={c.code}>
                                    {c.code} · {c.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </header>

                <div className="mt-6 grid items-start gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
                    {/* ═════════════ Left column ═════════════ */}
                    <div className="space-y-6">
                        {/* Plan card */}
                        <Card
                            aria-label="Current plan"
                            className="relative min-h-[253px] justify-between gap-0 overflow-hidden rounded-lg border-0 bg-neutral-950 py-7 text-white shadow-none"
                        >
                            {/* decoration */}
                            <div aria-hidden className="pointer-events-none absolute -bottom-14 -right-10 size-44 rounded-full bg-yellow-400">
                                <div className="absolute inset-4 rounded-full border border-yellow-700/30" />
                            </div>

                            <CardHeader className="relative flex flex-row items-center justify-between space-y-0 px-7 pb-0 pt-0">
                                <CardTitle className="text-lg font-semibold tracking-tight">SourceSense</CardTitle>
                                <Badge className="rounded-sm bg-yellow-400 px-3 text-xs font-bold uppercase tracking-wide text-neutral-950 hover:bg-yellow-400">
                                    {PLAN_META[plan].name}
                                </Badge>
                            </CardHeader>

                            <CardContent className="relative flex items-baseline gap-1.5 px-7 py-0">
                                {price === null ? (
                                    <span className="text-5xl font-semibold tracking-tight">Custom</span>
                                ) : price === 0 ? (
                                    <span className="text-5xl font-semibold tracking-tight">Free</span>
                                ) : (
                                    <>
                                        <span className="text-5xl font-semibold tracking-tight tabular-nums">
                                            {formatPrice(price, currency)}
                                        </span>
                                        <span className="text-neutral-400">/ month</span>
                                    </>
                                )}
                            </CardContent>

                            <CardFooter className="relative gap-10 border-none bg-transparent px-7 pb-5 pt-0">
                                {!isFree && (
                                    <div>
                                        <CardDescription className="text-[11px] uppercase tracking-wider text-neutral-400">
                                            {canceling ? "Ends" : "Renews"}
                                        </CardDescription>
                                        <p className="mt-1 text-sm font-semibold">{renewsLabel}</p>
                                    </div>
                                )}
                                <div>
                                    <CardDescription className="text-[11px] uppercase tracking-wider text-neutral-400">
                                        Status
                                    </CardDescription>
                                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold">
                                        <span className={cn("size-2 rounded-full", canceling ? "bg-amber-400" : "bg-green-400")} />
                                        {canceling ? "Canceling" : "Active"}
                                    </p>
                                </div>
                            </CardFooter>
                        </Card>

                        {/* Credits card */}
                        <Card aria-label="Credits" className={CARD}>
                            <CardHeader className={cn(HEAD, "space-y-0")}>
                                <CardDescription>Credits available</CardDescription>
                            </CardHeader>
                            <CardContent className={cn(BODY, "pt-1")}>
                                <div className="flex items-center justify-between gap-4">
                                    <p className="flex items-baseline gap-1.5">
                                        <span className="text-5xl font-semibold tracking-tight tabular-nums">{left}</span>
                                        <span className="text-neutral-400">/ {total}</span>
                                    </p>
                                    <Button className={cn(YELLOW_BTN, "h-11 rounded-lg px-5")} onClick={onTopUp}>
                                        Top up
                                    </Button>
                                </div>
                                <Progress
                                    value={pct}
                                    aria-label="Credits used"
                                    className="mt-4 h-2 bg-yellow-400"
                                />
                                <div className="mt-2 flex justify-between text-xs text-neutral-500">
                                    <span>{used} used</span>
                                    {!isFree && days !== null && <span>Resets in {days} {days === 1 ? "day" : "days"}</span>}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick actions */}
                        <div role="group" aria-label="Quick actions" className="flex gap-6">
                            {quickActions.map(({ label, icon: Icon, onClick, primary }) => (
                                <div key={label} className="flex flex-col items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        aria-label={label}
                                        onClick={onClick}
                                        className={cn(
                                            "size-14 rounded-lg",
                                            primary
                                                ? "border-yellow-400 bg-yellow-400 text-neutral-950 hover:bg-yellow-300"
                                                : "border-neutral-200 bg-white hover:bg-neutral-50"
                                        )}
                                    >
                                        <Icon className="size-5" aria-hidden />
                                    </Button>
                                    <span className="text-xs font-medium">{label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ═════════════ Right column ═════════════ */}
                    <div className="space-y-6">
                        {/* Activity */}
                        <Card aria-label="Activity" className={CARD}>
                            <CardHeader className={cn(HEAD, "flex flex-row items-center justify-between space-y-0 border-b")}>
                                <CardTitle className="text-lg font-semibold">Activity list</CardTitle>
                                {data.invoices.length > 0 && (
                                    <Button
                                        variant="outline"
                                        className="h-auto rounded-sm border-none bg-yellow-400 px-2.5 py-1.5 font-medium text-neutral-950 shadow-none hover:bg-yellow-300"
                                        onClick={onDownloadAll}
                                    >
                                        <Download />
                                        Download all
                                    </Button>
                                )}
                            </CardHeader>

                            <CardContent className={BODY}>
                                {/* Search + month filter */}
                                {data.invoices.length > 0 && (
                                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                        <div className="relative flex-1">
                                            <Search
                                                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
                                                aria-hidden
                                            />
                                            <Input
                                                type="search"
                                                value={query}
                                                onChange={(e) => {
                                                    setQuery(e.target.value)
                                                    setPage(1)
                                                }}
                                                placeholder="Search activity"
                                                aria-label="Search activity"
                                                className="h-10 rounded-lg border-neutral-200 bg-white pl-9 shadow-none outline-none"
                                            />
                                        </div>
                                        <Select
                                            value={month}
                                            onValueChange={(v) => {
                                                setMonth(v ?? ALL_MONTHS)
                                                setPage(1)
                                            }}
                                            
                                        >
                                            <SelectTrigger
                                                aria-label="Filter by month"
                                                className="h-10 py-5 w-full rounded-lg border-neutral-200 bg-white shadow-none sm:w-[180px]"
                                            >
                                                <SelectValue placeholder="All months" />
                                            </SelectTrigger>
                                            <SelectContent align="end">
                                                <SelectItem value={ALL_MONTHS}>All months</SelectItem>
                                                {monthOptions.map((m) => (
                                                    <SelectItem key={m} value={m}>
                                                        {m}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}

                                {data.invoices.length === 0 ? (
                                    <CardDescription className="mt-6">
                                        No activity yet. Payments and credit packs will show up here.
                                    </CardDescription>
                                ) : filtered.length === 0 ? (
                                    <div className="mt-6 flex flex-col items-start gap-2">
                                        <CardDescription>No activity matches your search.</CardDescription>
                                        <Button
                                            variant="link"
                                            className="h-auto p-0 font-medium text-neutral-950"
                                            onClick={() => {
                                                setQuery("")
                                                setMonth(ALL_MONTHS)
                                                setPage(1)
                                            }}
                                        >
                                            Clear filters
                                        </Button>
                                    </div>
                                ) : (
                                    groups.map(({ month: groupMonth, items }) => (
                                        <div key={groupMonth}>
                                            <CardDescription className="mb-1 ms-1 mt-6 text-xs font-medium uppercase tracking-wider">
                                                {groupMonth}
                                            </CardDescription>
                                            {items.map((inv) => (
                                                <Button
                                                    key={inv.id}
                                                    type="button"
                                                    variant="ghost"
                                                    aria-label={`Download invoice ${inv.id}`}
                                                    onClick={() => onDownloadInvoice?.(inv)}
                                                    className="h-auto w-full justify-start gap-4 whitespace-normal rounded-lg px-2 py-3 text-left font-normal hover:bg-neutral-50"
                                                >
                                                    <Avatar className="size-11 rounded-lg bg-transparent after:hidden">
                                                        <AvatarFallback className="rounded-lg bg-yellow-100 text-neutral-950">
                                                            {inv.credits ? <Zap className="size-5" /> : <FileText className="size-5" />}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block truncate font-semibold">{inv.description}</span>
                                                        <span className="block text-sm text-neutral-500">
                                                            {fmtShort(inv.date)} ·{" "}
                                                            <span
                                                                className={cn(
                                                                    inv.status === "failed" && "text-red-600",
                                                                    inv.status === "open" && "text-amber-600"
                                                                )}
                                                            >
                                                                {inv.status === "paid" ? "Paid" : inv.status === "open" ? "Open" : "Failed"}
                                                            </span>
                                                        </span>
                                                    </span>
                                                    <span className="flex flex-col items-end gap-1">
                                                        <span className="font-semibold tabular-nums">
                                                            −{formatPrice(inv.amount, inv.currency)}
                                                        </span>
                                                        {inv.credits ? (
                                                            <Badge className="bg-green-100 px-1.5 py-0 text-xs font-medium text-green-700 hover:bg-green-100">
                                                                +{inv.credits} credits
                                                            </Badge>
                                                        ) : null}
                                                    </span>
                                                </Button>
                                            ))}
                                        </div>
                                    ))
                                )}
                            </CardContent>

                            {totalPages > 1 && (
                                <CardFooter className="flex flex-col items-center justify-between gap-3 border-t border-neutral-200/70 px-6 py-4 sm:flex-row">
                                    <CardDescription className="text-xs">
                                        Showing {pageStart + 1}–{pageStart + pageItems.length} of {filtered.length}
                                    </CardDescription>
                                    <Pagination className="mx-0 w-auto">
                                        <PaginationContent>
                                            <PaginationItem>
                                                <PaginationPrevious
                                                    href="#"
                                                    aria-disabled={safePage === 1}
                                                    className={cn(safePage === 1 && "pointer-events-none opacity-50")}
                                                    onClick={(e) => {
                                                        e.preventDefault()
                                                        setPage(Math.max(1, safePage - 1))
                                                    }}
                                                />
                                            </PaginationItem>
                                            {pageList(safePage, totalPages).map((n, i) => (
                                                <PaginationItem key={`${n}-${i}`}>
                                                    {n === "…" ? (
                                                        <PaginationEllipsis />
                                                    ) : (
                                                        <PaginationLink
                                                            href="#"
                                                            isActive={n === safePage}
                                                            onClick={(e) => {
                                                                e.preventDefault()
                                                                setPage(n)
                                                            }}
                                                        >
                                                            {n}
                                                        </PaginationLink>
                                                    )}
                                                </PaginationItem>
                                            ))}
                                            <PaginationItem>
                                                <PaginationNext
                                                    href="#"
                                                    aria-disabled={safePage === totalPages}
                                                    className={cn(safePage === totalPages && "pointer-events-none opacity-50")}
                                                    onClick={(e) => {
                                                        e.preventDefault()
                                                        setPage(Math.min(totalPages, safePage + 1))
                                                    }}
                                                />
                                            </PaginationItem>
                                        </PaginationContent>
                                    </Pagination>
                                </CardFooter>
                            )}
                        </Card>

                        {/* Payment + cancel */}
                        <Card aria-label="Billing settings" className={cn(CARD, "overflow-hidden")}>
                            <SettingsRow
                                icon={<CreditCard className="size-5" />}
                                iconClass="bg-yellow-100"
                                title={data.paymentMethod ? "Payment method" : "No payment method"}
                                subtitle={
                                    data.paymentMethod
                                        ? `${data.paymentMethod.brand} •••• ${data.paymentMethod.last4} · expires ${data.paymentMethod.expires}`
                                        : "Add a card to upgrade"
                                }
                                onClick={onUpdatePaymentMethod}
                            />
                            {!isFree && <Separator />}
                            {!isFree &&
                                (canceling ? (
                                    <SettingsRow
                                        icon={<RotateCcw className="size-5" />}
                                        iconClass="bg-yellow-100"
                                        title="Resume plan"
                                        subtitle={`Your plan ends ${renewsLabel}`}
                                        disabled={busy}
                                        onClick={resume}
                                    />
                                ) : (
                                    <SettingsRow
                                        icon={<XCircle className="size-5 text-red-700" />}
                                        iconClass="bg-red-100"
                                        title="Cancel subscription"
                                        titleClass="text-red-700"
                                        subtitle={`You keep ${PLAN_META[plan].name} until ${renewsLabel}`}
                                        onClick={() => setCancelDialog(true)}
                                    />
                                ))}
                        </Card>
                    </div>
                </div>

                {/* ───────────── Change plan dialog ───────────── */}
                <Dialog open={planDialog} onOpenChange={setPlanDialog}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Choose a plan</DialogTitle>
                            <DialogDescription>Prices shown in {currency}.</DialogDescription>
                        </DialogHeader>

                        <RadioGroup
                            value={selected}
                            onValueChange={(v) => setSelected(v as PlanId)}
                            aria-label="Plan"
                            className="gap-3"
                        >
                            {(["free", "pro", "enterprise"] as PlanId[]).map((id) => {
                                const p = planPrice(id, currency)
                                return (
                                    <Label
                                        key={id}
                                        htmlFor={`plan-${id}`}
                                        className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 font-normal leading-normal transition-colors hover:bg-neutral-50 has-[[data-state=checked]]:border-neutral-950 has-[[data-state=checked]]:bg-neutral-50"
                                    >
                                        <RadioGroupItem id={`plan-${id}`} value={id} className="mt-1" />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2 font-semibold">
                                                {PLAN_META[id].name}
                                                {id === plan && <Badge variant="secondary">Current</Badge>}
                                                {id === "pro" && <Badge className="bg-yellow-400 text-neutral-950 hover:bg-yellow-400">Recommended</Badge>}
                                            </div>
                                            <p className="mt-1 text-sm text-neutral-500">{PLAN_META[id].tagline}</p>
                                            <ul className="mt-2 space-y-1 text-sm text-neutral-600">
                                                {FEATURES[id].slice(0, 3).map((f) => (
                                                    <li key={f} className="flex items-center gap-2">
                                                        <Check className="size-3.5 text-green-600" aria-hidden />
                                                        {f}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <div className="text-lg font-semibold tabular-nums">
                                                {p === null ? "Custom" : formatPrice(p, currency)}
                                            </div>
                                            <div className="text-xs text-neutral-500">{p === null ? "quote" : p === 0 ? "forever" : "per month"}</div>
                                        </div>
                                    </Label>
                                )
                            })}
                        </RadioGroup>

                        <DialogFooter>
                            <Button variant="outline" className="rounded-lg" onClick={() => setPlanDialog(false)}>
                                Close
                            </Button>
                            <Button
                                className={cn(YELLOW_BTN, "rounded-lg")}
                                disabled={busy || selected === plan}
                                onClick={confirmPlanChange}
                            >
                                {selected === "enterprise" ? "Contact sales" : `Switch to ${PLAN_META[selected].name}`}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* ───────────── Cancel confirmation ───────────── */}
                <AlertDialog open={cancelDialog} onOpenChange={setCancelDialog}>
                    <AlertDialogContent className="max-w-md">
                        <AlertDialogHeader>
                            <AlertDialogTitle>Cancel your subscription?</AlertDialogTitle>
                            <AlertDialogDescription>
                                You'll keep {PLAN_META[plan].name} until {renewsLabel}. After that your account moves to Free,
                                with limited uploads. Your documents stay safe.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel className="rounded-lg">Keep my plan</AlertDialogCancel>
                            <AlertDialogAction
                                className="rounded-lg bg-red-600 text-white hover:bg-red-700"
                                disabled={busy}
                                onClick={(e) => {
                                    e.preventDefault()
                                    confirmCancel()
                                }}
                            >
                                Cancel subscription
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </DashboardLayout>
    )
}

function SettingsRow({
    icon,
    iconClass,
    title,
    titleClass,
    subtitle,
    onClick,
    disabled,
}: {
    icon: React.ReactNode
    iconClass: string
    title: string
    titleClass?: string
    subtitle: string
    onClick?: () => void
    disabled?: boolean
}) {
    return (
        <Button
            type="button"
            variant="ghost"
            onClick={onClick}
            disabled={disabled}
            className="h-auto w-full justify-start gap-4 whitespace-normal rounded-none px-6 py-4 text-left font-normal hover:bg-neutral-50"
        >
            <Avatar className="size-11 rounded-lg bg-transparent after:hidden">
                <AvatarFallback className={cn("rounded-lg bg-yellow-100 text-neutral-950", iconClass)}>{icon}</AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1">
                <span className={cn("block font-semibold", titleClass)}>{title}</span>
                <span className="block truncate text-sm text-neutral-500">{subtitle}</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-neutral-500" aria-hidden />
        </Button>
    )
}