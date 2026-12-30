import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Button } from "../ui/button";
import { cn } from "cn";
import { api } from "../../services/api";
import { SiRazorpay, SiStripe } from "react-icons/si";
import { Loader2 } from "lucide-react";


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

export function TopUpDialog({ className, planCode, label = "Top up" }: { className?: string; planCode: string; label?: string }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState<Provider | null>(null);
    const [error, setError] = useState("");

    async function pay(provider: Provider) {
        setLoading(provider);
        setError("");
        try {
            const res = await api.post("/v1/payments/checkout", { provider, planCode });
            const data = res.data.data ?? res.data;

            if (data.provider === "stripe") {
                window.location.assign(data.url);
                return;
            }

            if (!(await loadRazorpay())) throw new Error("Could not load Razorpay");
            setOpen(false);
            new (window as any).Razorpay({
                key: data.keyId,
                subscription_id: data.subscriptionId,
                name: "SourceSense.ai",
                handler: () => {
                    window.location.reload();
                },
            }).open();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not start checkout");
        } finally {
            setLoading(null);
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>
                <div className={cn(className, "h-11 rounded-lg px-5 flex justify-center items-center cursor-pointer")}>{label}</div>
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>Choose payment method</DialogTitle>
                    <DialogDescription>You'll complete payment securely with the provider.</DialogDescription>
                </DialogHeader>

                <Button variant="outline" className="h-12 justify-start gap-3 px-4" disabled={!!loading} onClick={() => pay("razorpay")}>
                    {loading === "razorpay" ? <>
                        <Loader2 className="animate-spin size-5" />
                        Initializing...
                    </> : <>
                        <SiRazorpay aria-hidden className="size-5 text-[#3395FF]" />
                        Razorpay (UPI, Cards)
                    </>}
                </Button>
                <Button variant="outline" className="h-12 justify-start gap-3 px-4" disabled={!!loading} onClick={() => pay("stripe")}>
                    {loading === "stripe" ? <>
                        <Loader2 className="animate-spin size-5" />
                        Initializing...
                    </> : <>
                        <SiStripe aria-hidden className="size-5 text-[#635BFF]" />
                        Stripe (Cards)
                    </>}
                </Button>

                {error && <p className="text-sm text-red-500">{error}</p>}
            </DialogContent>
        </Dialog>
    );
}