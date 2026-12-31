import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Button } from "../ui/button";
import { cn } from "cn";
import { api } from "../../services/api";
import { SiRazorpay, SiStripe } from "react-icons/si";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { usePlans, type Plan } from "../../hooks/usePlans";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { queryClient } from "../../lib/queryClient";
import { toast } from "sonner";

const SALES_EMAIL = import.meta.env.VITE_SALES_EMAIL;
type Provider = "stripe" | "razorpay";

function loadRazorpay() {
    return new Promise<boolean>((resolve) => {
        if ((window as any).Razorpay) return resolve(true);
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => {
            script.remove();
            resolve(false);
        };
        document.body.appendChild(script);
    });
}

const formatPrice = ({ planPrice, currency }: Plan) =>
    planPrice === null
        ? "Custom"
        : new Intl.NumberFormat("en", { style: "currency", currency }).format(planPrice / 100);

export function TopUpDialog({ className, currentPlanCode, label = "Top up" }: { className?: string; currentPlanCode: string; label?: string }) {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState<Plan | null>(null);
    const [loading, setLoading] = useState<Provider | null>(null);
    const [error, setError] = useState("");
    const { data: plans, isPending, isError, refetch } = usePlans();

    function handleOpenChange(next: boolean) {
        setOpen(next);
        if (!next) {
            setSelected(null);
            setError("");
        }
    }

    async function pay(provider: Provider) {
        if (!selected) return;
        setLoading(provider);
        setError("");

        try {
            const res = await api.post("/v1/payments/checkout", { provider, planCode: selected.code });
            const data = res.data.data ?? res.data;

            if (data.provider === "stripe") {
                window.location.assign(data.url);
                return;
            }

            if (!(await loadRazorpay())) throw new Error("Could not load Razorpay");

            const showError = (message: string) => {
                setOpen(true);
                setError(message);
            };

            const refreshSubscription = () =>
                queryClient.invalidateQueries({ queryKey: ["subscription"] });

            const updateStatus = (status: "failed" | "cancelled", extra?: { paymentId?: string; reason?: string }) =>
                api.patch("/v1/payments/razorpay/status", { orderId: data.orderId, status, ...extra })
                    .catch(console.error);

            const checkout = new (window as any).Razorpay({
                key: data.keyId,
                order_id: data.orderId,
                amount: data.amount,
                currency: data.currency,
                name: "SourceSense.ai",
                handler: async (response: Record<string, string>) => {
                    setLoading(provider);
                    try {
                        await api.post("/v1/payments/razorpay/verify", response);
                        await refreshSubscription();
                        handleOpenChange(false);
                        toast.success("Payment successful");
                    } catch {
                        showError("Payment received, but we couldn't verify it. Please contact support.");
                    } finally {
                        setLoading(null);
                    }
                },
                modal: {
                    ondismiss: async () => {
                        setTimeout(() => setOpen(false));
                        setError((previous) => previous || "Payment cancelled.");
                        await updateStatus("cancelled");
                        await refreshSubscription();
                    },
                },
            });

            checkout.on("payment.failed", (response: any) => {
                void updateStatus("failed", {
                    paymentId: response.error?.metadata?.payment_id,
                    reason: response.error?.description,
                });
                setError(response.error?.description ?? "Payment failed.");
            });

            checkout.open();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not start checkout");
        } finally {
            setLoading(null);
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger className={cn(className, "flex h-11 cursor-pointer items-center justify-center rounded-lg px-5")}>
                {label}
            </DialogTrigger>
            <DialogContent
                className={cn(
                    "max-h-[90vh] overflow-y-auto",
                    selected ? "sm:max-w-sm" : "w-[70vw] sm:max-w-5xl",
                )}
            >
                <DialogHeader>
                    <DialogTitle>{selected ? "Choose payment method" : "Choose a plan"}</DialogTitle>
                </DialogHeader>

                {!selected ? (
                    <>
                        {isPending && <Loader2 className="mx-auto size-6 animate-spin" />}
                        {isError && (
                            <Button variant="outline" onClick={() => refetch()}>
                                Couldn't load plans. Try again
                            </Button>
                        )}
                        <div className="grid gap-3 sm:grid-cols-3">
                            {[...(plans ?? [])]
                                .sort((a, b) => a.sortOrder - b.sortOrder)
                                .map((plan) => {
                                    const isCurrent = plan.code === currentPlanCode;
                                    const isFree = plan.planPrice === 0;
                                    const isDisabled = isCurrent || isFree;

                                    return (
                                        <Card key={plan.id} className={cn("h-full", isDisabled && "bg-neutral-50 opacity-60")}>
                                            <CardHeader>
                                                <CardTitle>{plan.planName}</CardTitle>
                                                <CardDescription>{plan.description}</CardDescription>
                                                <p className="text-2xl font-semibold">{formatPrice(plan)}</p>
                                            </CardHeader>

                                            <CardContent className="flex-1">
                                                <ul className="space-y-2">
                                                    {[...plan.features]
                                                        .sort((a, b) => a.sortOrder - b.sortOrder)
                                                        .map((feature) => (
                                                            <li key={feature.id} className="flex items-start gap-2 text-xs">
                                                                <Check className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                                                                {feature.title}
                                                            </li>
                                                        ))}
                                                </ul>
                                            </CardContent>

                                            <CardFooter>
                                                {plan.planPrice === null && !isCurrent ? (
                                                    <a
                                                        href={`mailto:${SALES_EMAIL}?subject=${encodeURIComponent(`${plan.planName} plan enquiry`)}`}
                                                        className="flex h-11 w-full items-center justify-center rounded-lg bg-neutral-950 text-sm font-semibold text-white hover:bg-neutral-800"
                                                    >
                                                        Contact sales
                                                    </a>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        disabled={isDisabled}
                                                        onClick={() => setSelected(plan)}
                                                        className={cn(
                                                            "flex h-11 w-full items-center justify-center rounded-lg text-sm font-semibold",
                                                            isDisabled
                                                                ? "cursor-not-allowed bg-neutral-100 text-neutral-400"
                                                                : "cursor-pointer bg-yellow-400 text-neutral-950 hover:bg-yellow-300",
                                                        )}
                                                    >
                                                        {isCurrent ? "Current plan" : isFree ? "Free" : "Choose plan"}
                                                    </button>
                                                )}
                                            </CardFooter>
                                        </Card>
                                    );
                                })}
                        </div>
                    </>
                ) : (
                    <>
                        <Button variant="outline" className="h-12 justify-start gap-3 px-4" disabled={!!loading} onClick={() => pay("razorpay")}>
                            {loading === "razorpay" ? (
                                <>
                                    <Loader2 className="size-5 animate-spin" />
                                    Initializing...
                                </>
                            ) : (
                                <>
                                    <SiRazorpay aria-hidden className="size-5 text-[#3395FF]" />
                                    Razorpay (UPI, Cards)
                                </>
                            )}
                        </Button>
                        <Button variant="outline" className="h-12 justify-start gap-3 px-4" disabled={!!loading} onClick={() => pay("stripe")}>
                            {loading === "stripe" ? (
                                <>
                                    <Loader2 className="size-5 animate-spin" />
                                    Initializing...
                                </>
                            ) : (
                                <>
                                    <SiStripe aria-hidden className="size-5 text-[#635BFF]" />
                                    Stripe (Cards)
                                </>
                            )}
                        </Button>
                        <Button
                            variant="ghost"
                            disabled={!!loading}
                            onClick={() => {
                                setSelected(null);
                                setError("");
                            }}
                        >
                            <ArrowLeft className="size-4" /> Back to plans
                        </Button>
                    </>
                )}

                {error && <p className="text-sm text-red-500">{error}</p>}
            </DialogContent>
        </Dialog>
    );
}